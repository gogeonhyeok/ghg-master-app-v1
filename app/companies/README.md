# Singapore companies

The page offers ACRA registrations (the default) and an **SGX-listed** tab at
`/companies?source=sgx`. Switching directories resets to page 1 and retains the
page size. Each directory fetches only its own endpoint.

## SGX listings

The SGX tab reads
`https://vffz3e1r44.execute-api.ap-southeast-1.amazonaws.com/moomoo/companies`
from the Next.js server, using `page` and `size` only. It displays the symbol,
name, exchange, Stock/REIT classification, Moomoo link and market capitalization.
The count represents listings, which may include multiple securities per issuer.
The route does not support company-name search.

Market capitalization preserves Moomoo's display text (M = million, B = billion),
with an em dash for missing values. No currency is inferred. The retrieval time
is shown in Singapore time; the backend may reuse its directory for five minutes.
Responses are validated, fetched without Next.js caching and bounded by a
30-second timeout to allow the backend to collect source pages on a cache miss.
Pagination, page size, page jumps, refresh and retry retain `source=sgx`. Until
the backend is deployed, errors display a retry state. No API key is needed.

## ACRA registrations

`/companies` reads the Lambda endpoint
`https://vffz3e1r44.execute-api.ap-southeast-1.amazonaws.com/singapore/companies`
from the Next.js server. No browser-to-Lambda requests or CORS configuration are
needed. The URL is fixed in `data.ts`.

The page accepts `page` (1–1,000,000, default 1), `size` (1–100, default 25),
and optional `entity_name` (for example, `/companies?entity_name=DBS`). Invalid
or repeated pagination values use the defaults. Names are trimmed and forwarded
as the Lambda's `entity_name` parameter using URL encoding. Blank names list all
companies; repeated names and names longer than 256 characters show a validation
message without fetching. Matching follows the upstream field search semantics.

Search and page size changes reset to page 1. Previous/next links, page jumps,
page size changes, refresh and retry preserve the search. Clear search keeps the
page size and returns to page 1.
Link prefetching is disabled to avoid unnecessary Lambda requests.

The expected API response is `{ page, size, total, companies }`. Each company has
`uen`, `name`, `status`, `entityType`, `registrationDate`, `streetName` and
`postalCode`. The last three fields may be null. Postal codes stay strings.
The response is validated before rendering and fetched without caching, with a
25-second timeout. The directory includes registered local companies only.

The page shows an unavailable state with a retry link for service errors,
timeouts and malformed data. Failed requests are logged on the Next.js server
with the `[companies]` prefix; upstream HTTP failures include their status code.
Internal error details are not displayed in the browser. Empty results have a
separate state.

Run `npm test -- --runInBand --watchman=false app/companies` for fixture-based
data and page tests; these do not require a deployed Lambda.
