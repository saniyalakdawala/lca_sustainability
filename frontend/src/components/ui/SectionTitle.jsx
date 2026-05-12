/* Props: children (string), subtitle (string?) */
export default function SectionTitle({ children, subtitle }) {
  return (
    <div className="pl-4 border-l-[3px] border-caramel mb-4">
      <h2 className="font-display text-lg font-semibold text-cocoa leading-snug">{children}</h2>
      {subtitle && <p className="text-xs text-olive mt-0.5">{subtitle}</p>}
    </div>
  )
}
