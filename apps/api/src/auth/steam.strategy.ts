import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const SteamStrategy = require("passport-steam").Strategy;

export interface SteamProfile {
  id: string;
  displayName: string;
}

@Injectable()
export class SteamAuthStrategy extends PassportStrategy(SteamStrategy, "steam") {
  constructor() {
    super({
      returnURL: process.env.STEAM_RETURN_URL,
      realm: process.env.STEAM_REALM,
      apiKey: process.env.STEAM_API_KEY,
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async validate(_identifier: string, profile: SteamProfile): Promise<SteamProfile> {
    return profile;
  }
}
