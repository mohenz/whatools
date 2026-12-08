// Bloom 11: 날짜·숫자는 Intl + ko-KR
const TZ = "Asia/Seoul";

const dateFmt = new Intl.DateTimeFormat("ko-KR", { timeZone: TZ, year: "numeric", month: "long", day: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TZ,
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));
export const formatPercent = (value: number) =>
  new Intl.NumberFormat("ko-KR", { style: "percent", maximumFractionDigits: 0 }).format(value / 100);
export const formatCount = (value: number) => new Intl.NumberFormat("ko-KR").format(value);
