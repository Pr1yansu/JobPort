"use client";

import { CldUploadWidget } from "next-cloudinary";
import { Button, ButtonProps } from "@/components/ui/button";

type UploadButtonProps = Pick<ButtonProps, "size" | "variant" | "children"> & {
  onUpload: (url: string) => void;
};

/** Opens Cloudinary's upload window and hands back the picture's address. */
const UploadButton = ({ onUpload, ...button }: UploadButtonProps) => (
  <CldUploadWidget
    uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
    onSuccess={({ info }) => {
      if (info && typeof info !== "string") onUpload(info.secure_url);
    }}
  >
    {({ open }) => <Button {...button} type="button" onClick={() => open()} />}
  </CldUploadWidget>
);

export default UploadButton;
