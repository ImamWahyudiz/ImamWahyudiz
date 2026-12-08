// Level-1 subtitles. Shared by the sky and the layout tests so both measure the same strings.
export const makeSubs = (merged, projects, skills) => ({
  contributions: `${merged} merged upstream PRs`,
  projects: `${projects} selected builds`,
  skills: `${skills} groups`,
});
