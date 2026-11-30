// Go back if the user came from another screen of this app; otherwise go home.
// (router.back() on a screen opened directly would leave the app.)
export function goBack(router: { back: () => void; push: (href: string) => void }) {
  if (typeof window !== "undefined" && window.history.length > 1 && document.referrer.startsWith(window.location.origin)) router.back();
  else router.push("/");
}
