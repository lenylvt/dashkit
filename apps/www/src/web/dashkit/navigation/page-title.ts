const SEPARATOR = " · ";

/** A page's document title: its own, then the product's ("Invoices · DashKit"). */
export function pageTitle(title: string | undefined, product: string) {
  return title === undefined ? product : `${title}${SEPARATOR}${product}`;
}

/** The page's own title inside a document title made by pageTitle. */
export function ownTitle(documentTitle: string) {
  const at = documentTitle.lastIndexOf(SEPARATOR);
  return at === -1 ? documentTitle : documentTitle.slice(0, at);
}
