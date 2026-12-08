import { redirect } from 'next/navigation'

// Old URL: kept so existing links and bookmarks still work.
export default function OldSspPage(): never {
  redirect('/dashboard/account/sign-out-everywhere')
}
