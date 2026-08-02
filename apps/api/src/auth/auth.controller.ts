import { Controller, Get, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import type { SteamProfile } from "./steam.strategy";

@Controller("auth/steam")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  @UseGuards(AuthGuard("steam"))
  login() {
    // Passport redirects to Steam; nothing to do here.
  }

  @Get("return")
  @UseGuards(AuthGuard("steam"))
  async return(@Req() req: Request, @Res() res: Response) {
    const profile = req.user as SteamProfile;
    const user = await this.authService.findOrCreateFromSteam(profile);
    const token = await this.authService.issueSessionToken(user.id, user.steamId);

    res.cookie("csplay_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.redirect(user.isCalibrated ? `${process.env.WEB_APP_URL}/play` : `${process.env.WEB_APP_URL}/onboarding`);
  }

  @Get("logout")
  logout(@Res() res: Response) {
    res.clearCookie("csplay_session");
    res.redirect(process.env.WEB_APP_URL ?? "/");
  }
}
