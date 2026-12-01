import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  UseGuards,
} from "@nestjs/common";
import { CurrentIdentity, OidcAuthGuard, type Identity } from "../auth";
import { parseProfilePreferences } from "./profile-preferences";
import { ProfilesService, type Profile } from "./profiles.service";

@Controller("api/v1/me")
@UseGuards(OidcAuthGuard)
export class ProfilesController {
  constructor(
    @Inject(ProfilesService) private readonly profiles: ProfilesService,
  ) {}

  @Get()
  getProfile(@CurrentIdentity() identity: Identity): Promise<Profile> {
    return this.profiles.getOrUpdateProfile(identity.subject);
  }

  @Patch()
  updateProfile(
    @CurrentIdentity() identity: Identity,
    @Body() body: unknown,
  ): Promise<Profile> {
    return this.profiles.getOrUpdateProfile(
      identity.subject,
      parseProfilePreferences(body),
    );
  }
}
