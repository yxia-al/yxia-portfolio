// A decorative separator that goes between two sections: one thin line that is
// see-through at both ends and pink in the middle.
function SectionDivider() {
  return (
    // aria-hidden: it is only decoration, so screen readers skip it.
    // my-6 = 24px of extra space above and below the line.
    <div aria-hidden="true" className="mx-auto my-6 max-w-3xl px-6">
      {/* "via-rose" = the middle color; "from-transparent" and "to-transparent" make
          both ends fade out */}
      <div className="h-px bg-linear-to-r from-transparent via-rose to-transparent" />
    </div>
  )
}

export default SectionDivider
