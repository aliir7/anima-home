import { toast, type ExternalToast } from "sonner";

type Position = NonNullable<ExternalToast["position"]>;

export const showSuccessToast = (
  msg: string,
  position: Position,
  desc?: string,
) => toast.success(msg, { position, description: desc });

export const showErrorToast = (
  msg: string,
  position: Position,
  desc?: string,
) => toast.error(msg, { position, description: desc });
