"use client";

import { useActionState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AvatarActionState } from "@/lib/members/avatar-actions";

export function AvatarUploadForm({
  action
}: {
  action: (state: AvatarActionState, formData: FormData) => Promise<AvatarActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>头像上传</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-2">
            <Label htmlFor="avatar">头像 JPG/PNG</Label>
            <Input id="avatar" name="avatar" type="file" accept=".jpg,.jpeg,.png" required />
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            <Camera className="h-4 w-4" />
            {pending ? "上传中" : "上传头像"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
