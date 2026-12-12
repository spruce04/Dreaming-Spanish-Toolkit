// DS now uses class names that change on each deployment, so an exact name match doesn't work

// Look up CSS classes by keyword and return a match
function classMatch(scope, name, within = "") {
  // Regex and selector to match against
  const re = new RegExp("^_" + name + "_[a-z0-9]+_\\d+$", "i");
  let selector = "[class*=\"_" + name + "_\"]";
  if (within !== "") { // Only look for elements nested inside those with "within" selector
    selector = within + " " + selector;
  }

  // Get all elements in the scope that match the selector (class list contains "_name_")
  const elements = scope.querySelectorAll(selector); 
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    // Only take names from the base DS site not the toolkit
    if (el.closest("#toolkitCard")) { 
      continue;
    }
    // Find if a specific class name matches the regex and return it
    for (let j = 0; j < el.classList.length; j++) {
      const match = el.classList[j];
      if (re.test(match)) {
        return match;
      }
    }
  }

  console.log(`Couldn't find site class for "${name}"`);
  return "";
}