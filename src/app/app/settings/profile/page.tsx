import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ProfileSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile settings</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Displayed on client deal links and completion receipts.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Business identity</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label htmlFor="name">Full name</Label><Input id="name" placeholder="Your full name" /></div>
          <div><Label htmlFor="biz">Display / business name</Label><Input id="biz" placeholder="Studio name" /></div>
          <div><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="you@studio.com" disabled /></div>
          <Button size="sm" disabled>Save changes (connect Supabase)</Button>
        </CardContent>
      </Card>
    </div>
  );
}
