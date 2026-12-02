import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  UseGuards,
} from "@nestjs/common";
import { ProfilePreferencesSchema, type Profile } from "@simlab/contracts";
import { CurrentIdentity, OidcAuthGuard, type Identity } from "../auth";
import { ProfilesService } from "./profiles.service";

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
    const preferences = ProfilePreferencesSchema.safeParse(body);
    if (!preferences.success) {
      throw new BadRequestException("Preferências de perfil inválidas.");
    }
    return this.profiles.getOrUpdateProfile(identity.subject, preferences.data);
  }
}
