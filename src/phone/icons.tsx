import type { ReactNode, SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }
const S = ({ size = 24, children, ...p }: P & { children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>{children}</svg>
)

export const Plus = (p: P) => <S {...p}><path d="M12 3v18M3 12h18" /></S>
export const Menu = (p: P) => <S {...p}><path d="M3 5h18M3 12h18M3 19h18" /></S>
export const ChevronDown = (p: P) => <S {...p}><path d="m5 9 7 7 7-7" /></S>
export const Back = (p: P) => <S {...p}><path d="M15.500 3 7 12l8.500 9" /></S>
export const More = (p: P) => (
  <S {...p} fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.600" /><circle cx="12" cy="12" r="1.600" /><circle cx="19" cy="12" r="1.600" /></S>
)
export const AddUser = (p: P) => <S {...p}><circle cx="10" cy="7.500" r="4" /><path d="M2.500 21c0-4 3-6.500 7.500-6.500s7.500 2.500 7.500 6.500M19.500 7v6M16.500 10h6" /></S>
export const Link = (p: P) => <S {...p}><path d="m9.700 14.300 4.600-4.600M10.500 6.500l1.800-1.800a5 5 0 0 1 7 7l-1.800 1.800M13.500 17.500l-1.800 1.800a5 5 0 0 1-7-7l1.800-1.800" /></S>

export const GridTab = (p: P) => <S {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18M3 9h18M3 15h18" strokeWidth={1.600} /></S>
export const ReelTab = (p: P) => <S {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><path d="m10 8.500 5.600 3.500-5.600 3.500Z" fill="currentColor" /></S>
export const Repost = (p: P) => <S {...p}><path d="M4 11V9.500A3.500 3.500 0 0 1 7.500 6H19M15.500 2.500 19 6l-3.500 3.500M20 13v1.500a3.500 3.500 0 0 1-3.500 3.500H5M8.500 21.500 5 18l3.500-3.500" /></S>
export const TagTab = (p: P) => <S {...p}><path d="M9 5.500 12 2.500l3 3h4a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.500a2 2 0 0 1 2-2Z" /><circle cx="12" cy="11.500" r="2.500" /><path d="M7 20.500c.4-2.400 2.200-3.700 5-3.700s4.600 1.300 5 3.700" /></S>

export const Heart = (p: P) => (
  <S {...p}><path d="M16.792 3.904A4.989 4.989 0 0 1 21.500 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.500 12.167 2.500 9.122a4.989 4.989 0 0 1 4.708-5.218 4.210 4.210 0 0 1 3.675 1.941c.840 1.175.980 1.763 1.120 1.763s.278-.588 1.110-1.766a4.170 4.170 0 0 1 3.679-1.938Z" /></S>
)
export const Comment = (p: P) => <S {...p}><path d="M20.656 17.008a9.993 9.993 0 1 0-3.590 3.615L22 22Z" /></S>
export const Send = (p: P) => <S {...p}><path d="M22 3 9.218 10.083M11.698 20.334 22 3.001H2l7.218 7.083Z" /></S>
export const Save = (p: P) => <S {...p}><path d="M20 21 12 13.440 4 21V3h16Z" /></S>

export const Home = (p: P) => <S {...p}><path d="M9.005 16.545a2.997 2.997 0 0 1 5.995 0V22h7V11.543L12 2 2 11.543V22h7.005Z" /></S>
export const Search = (p: P) => <S {...p}><circle cx="10.500" cy="10.500" r="8" /><path d="m16.500 16.500 5 5" /></S>
export const Muted = (p: P) => <S {...p} fill="currentColor" stroke="none"><path d="M3 9v6h4l6 5V4L7 9Z" /><path d="m16 9.500 5 5m0-5-5 5" stroke="currentColor" strokeWidth={2} /></S>
export const Sound = (p: P) => <S {...p} fill="currentColor" stroke="none"><path d="M3 9v6h4l6 5V4L7 9Z" /><path d="M16 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth={2} /></S>
export const Play = (p: P) => <S {...p}><path d="M7 4.500v15l12-7.500Z" /></S>

/* Grid badges */
export const PinBadge = (p: P) => (
  <S {...p} fill="currentColor" stroke="none"><g transform="rotate(45 12 12)"><path d="M8 2h8a1 1 0 0 1 .7 1.700L15.500 5v5.500l3 3.200c.6.700.2 1.800-.8 1.800H6.300c-1 0-1.400-1.100-.8-1.800l3-3.200V5L7.300 3.700A1 1 0 0 1 8 2Z" /><path d="M11 15h2v6.500a1 1 0 0 1-2 0Z" /></g></S>
)
export const CarouselBadge = (p: P) => (
  <S {...p} viewBox="0 0 48 48" fill="currentColor" stroke="none"><path d="M34.800 29.700V11c0-2.900-2.300-5.200-5.200-5.200H11c-2.900 0-5.200 2.300-5.200 5.200v18.700c0 2.900 2.300 5.200 5.200 5.200h18.700c2.800-.1 5.100-2.400 5.100-5.200ZM39.200 15v16.100c0 4.500-3.700 8.200-8.200 8.200H14.900c-.6 0-.9.700-.5 1.100 1 1.100 2.400 1.800 4.100 1.800h13.400c5.700 0 10.300-4.600 10.300-10.300V18.500c0-1.600-.7-3.100-1.800-4.100-.5-.4-1.200 0-1.200.6Z" /></S>
)
export const ReelBadge = (p: P) => (
  <S {...p} fill="currentColor" stroke="none"><path fillRule="evenodd" d="M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2Zm2.200 6.300v7.400c0 .8.800 1.200 1.500.9l5.700-3.700c.6-.4.6-1.300 0-1.700l-5.700-3.700c-.7-.4-1.500 0-1.500.8Z" /></S>
)
export const Verified = ({ size = 14 }: P) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="#0095f6" role="img" aria-label="Verified" style={{ flexShrink: 0 }}>
    <path fillRule="evenodd" d="M19.998 3.094 14.638 0l-2.972 5.150H5.432v6.354L0 14.640 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.360-3.094L25.358 40l3.232-5.600h6.162v-6.010L40 25.359 36.905 20 40 14.641l-5.248-3.030v-6.460h-6.419L25.358 0l-5.360 3.094Zm7.415 11.225 2.254 2.287-11.430 11.500-6.835-6.930 2.244-2.258 4.587 4.581 9.180-9.180Z" />
  </svg>
)
export const Status = () => (
  <svg width="78" height="13" viewBox="0 0 78 13" fill="currentColor" aria-hidden>
    <rect x="0" y="8" width="3.200" height="4.500" rx=".9" /><rect x="5" y="5.500" width="3.200" height="7" rx=".9" /><rect x="10" y="3" width="3.200" height="9.500" rx=".9" /><rect x="15" y="0" width="3.200" height="12.500" rx=".9" />
    <path d="M34 2.600c2.400 0 4.600.9 6.200 2.500l1.200-1.200A10.600 10.600 0 0 0 34 .9c-2.900 0-5.500 1.100-7.400 3l1.200 1.200A8.800 8.800 0 0 1 34 2.600Zm0 3.900c1.300 0 2.500.5 3.400 1.300l1.300-1.200A6.800 6.800 0 0 0 34 4.700c-1.800 0-3.500.7-4.700 1.900l1.300 1.200c.9-.8 2.100-1.300 3.400-1.300Zm0 2.200c-.8 0-1.500.3-2.100.8l2.100 2.200 2.100-2.200c-.6-.5-1.300-.8-2.100-.8Z" />
    <rect x="49.500" y=".5" width="24" height="12" rx="3.600" fill="none" stroke="currentColor" opacity=".4" /><rect x="51" y="2" width="21" height="9" rx="2.300" /><path d="M75 4.500v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2Z" opacity=".5" />
  </svg>
)
