/** Re-mounts on every route change, so each page fades in (0.3s, CSS only). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-fade">{children}</div>;
}
