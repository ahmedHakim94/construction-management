import { useState } from "react";
import {
  IconButton,
  InputAdornment,
  type TextFieldProps,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { AppInput } from "./AppInput";

export function AppPasswordInput({ slotProps, ...props }: TextFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const existingInputSlot =
    slotProps?.input && typeof slotProps.input === "object"
      ? slotProps.input
      : undefined;

  return (
    <AppInput
      {...props}
      type={showPassword ? "text" : "password"}
      slotProps={{
        ...slotProps,
        input: {
          ...existingInputSlot,
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
