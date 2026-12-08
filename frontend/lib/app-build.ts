/** True in the build that ships inside the Android app (the static export). Fixed at build time. */
export const IS_APP_BUILD = process.env.NEXT_PUBLIC_APP_BUILD === '1';
