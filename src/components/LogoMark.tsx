interface LogoMarkProps {
  className?: string;
}

export default function LogoMark({ className = "h-8 w-8" }: LogoMarkProps) {
  return <img src="/icon.png" alt="" className={`${className} rounded-[22%] object-cover`} aria-hidden="true" />;
}
