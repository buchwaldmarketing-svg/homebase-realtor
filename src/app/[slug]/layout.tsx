export default function SlugLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-[430px] mx-auto min-h-screen relative overflow-x-hidden">
      {children}
    </div>
  )
}
