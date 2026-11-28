// The home address ("/"). The app starts on "My Notebooks", so we send visitors straight there.

import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/notebooks");
}
