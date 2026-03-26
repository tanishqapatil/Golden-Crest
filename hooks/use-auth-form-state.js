"use client";

import { useActionState } from "react";

const initialState = {
  error: "",
  success: "",
  values: {},
};

export function useAuthFormState(action) {
  return useActionState(action, initialState);
}
