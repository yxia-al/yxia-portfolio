// A decorative separator that goes between two sections: a thin line that fades out at
// both ends, with a small diamond and two dots in the middle.
function SectionDivider() {
  return (
    // aria-hidden: it is only decoration, so screen readers skip it
    <div aria-hidden="true" className="mx-auto flex max-w-3xl items-center gap-3 px-6">
      {/* left line: invisible (transparent) on the far left, pink next to the diamond */}
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-rose" />

      <span className="h-1.5 w-1.5 rounded-full bg-rose" />
      {/* the diamond: a small square turned 45 degrees (rotate-45) */}
      <span className="h-2.5 w-2.5 rotate-45 bg-rose-dark" />
      <span className="h-1.5 w-1.5 rounded-full bg-rose" />

      {/* right line: the same, mirrored */}
      <span className="h-px flex-1 bg-linear-to-l from-transparent to-rose" />
    </div>
  )
}

export default SectionDivider
