// components/icons/TechStackIcons.tsx
import { siNextdotjs, siCloudflare, siSupabase, siGooglegemini } from 'simple-icons';

const IconWrapper = ({ path, className }: { path: string; className?: string }) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="currentColor"
  >
    <path d={path} />
  </svg>
);

export const NextJsIcon = ({ className }: { className?: string }) => (
  <IconWrapper path={siNextdotjs.path} className={className} />
);

export const CloudflareIcon = ({ className }: { className?: string }) => (
  <IconWrapper path={siCloudflare.path} className={className} />
);

export const SupabaseIcon = ({ className }: { className?: string }) => (
  <IconWrapper path={siSupabase.path} className={className} />
);

export const GeminiIcon = ({ className }: { className?: string }) => (
  <IconWrapper path={siGooglegemini.path} className={className} />
);