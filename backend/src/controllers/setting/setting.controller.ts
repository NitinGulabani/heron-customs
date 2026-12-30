import { ControllerContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import { response } from "@/lib/response";
import settingMessages from "@/messages/setting";
import { UpdateSettingDto } from "@/schemas/setting";
import { SettingService } from "@/services/setting";

const detail = async ({ user }: RequestContext) => {
  const result = await SettingService.detail({ user });

  return response({ data: result, message: settingMessages.detail });
};

const update = async ({ data, user }: ControllerContext<UpdateSettingDto>) => {
  const result = await SettingService.update({ data, user });

  return response({ data: result, message: settingMessages.update });
};

const SettingController = { detail, update };

export default SettingController;
