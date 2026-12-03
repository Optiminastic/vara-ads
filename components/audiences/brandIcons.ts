import {
  BrandAndroidIcon,
  BrandAndroidWebviewIcon,
  BrandChromeIcon,
  BrandEdgeIcon,
  BrandFirefoxIcon,
  BrandIeIcon,
  BrandIosIcon,
  BrandLinuxIcon,
  BrandMacosIcon,
  BrandMiuiIcon,
  BrandOperaIcon,
  BrandSafariIcon,
  BrandSamsungInternetIcon,
  BrandWindowsIcon,
} from "@/icons"

/** Brand logo for each OS / browser value used in audience targeting. */
export const BRAND_ICONS: Record<string, React.ElementType> = {
  windows: BrandWindowsIcon,
  linux: BrandLinuxIcon,
  macos: BrandMacosIcon,
  android: BrandAndroidIcon,
  ios: BrandIosIcon,
  chrome: BrandChromeIcon,
  safari: BrandSafariIcon,
  firefox: BrandFirefoxIcon,
  opera: BrandOperaIcon,
  ie: BrandIeIcon,
  edge: BrandEdgeIcon,
  samsung: BrandSamsungInternetIcon,
  miui: BrandMiuiIcon,
  android_webview: BrandAndroidWebviewIcon,
}
