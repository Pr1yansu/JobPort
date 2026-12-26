"use client";

import { CompanyMark } from "@/components/flags/company-mark";
import UploadButton from "@/components/upload-button";
import { Button } from "@/components/ui/button";

/** Without a Cloudinary account there is nowhere to put a picture. The flag stays. */
const CAN_UPLOAD = !!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

type LogoUploadProps = {
  name: string;
  logoUrl?: string | null;
  onChange: (url: string) => void;
};

/** Shows the logo, or the flag that flies until there is one. */
export function LogoUpload({ name, logoUrl, onChange }: LogoUploadProps) {
  return (
    <div className="flex items-center gap-5">
      <CompanyMark name={name} logoUrl={logoUrl} size={72} />
      <div className="flex flex-col items-start gap-1.5">
        <div className="flex gap-2">
          {CAN_UPLOAD && (
            <UploadButton variant="secondary" size="sm" onUpload={onChange}>
              {logoUrl ? "Change logo" : "Upload a logo"}
            </UploadButton>
          )}
          {logoUrl && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
              Remove
            </Button>
          )}
        </div>
        {!logoUrl && <p className="text-sm text-soft">This flag stands for a company without a logo.</p>}
      </div>
    </div>
  );
}
