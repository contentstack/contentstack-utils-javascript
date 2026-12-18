/**
 * Updates asset URLs in a GraphQL response in-place. Walks the response data,
 * finds RTE fields that have `embedded_itemsConnection`, and sets each
 * embedded asset's `asset-link` attribute in the JSON to the asset's `url`
 * from the response. Use after fetching content via GraphQL so RTE JSON
 * contains correct asset URLs for rendering.
 *
 * @param gqlResponse - The raw GraphQL response object (e.g. `{ data: { ... } }`). Modified in place.
 */
export function updateAssetURLForGQL(gqlResponse:any) {
  try {
    const response = gqlResponse?.data;
    for (let contentType in response) {
      if ("items" in response[contentType]) {
        const entries = response[contentType].items;

        entries.forEach((entry:any) => {              // iterate over all entries
          processEntry(entry);
        });
      } else { 
        processEntry(response[contentType]);        
       }
    }
  } catch (error) {
    console.error('Error in updating asset URL for GQL response', error);
  }
}

function processEntry(entry:any) {
  for (let field in entry) {
    const fieldData = entry[field];
    if (fieldData instanceof Array) {
      fieldData.forEach((data:any) => {
        findRTEFieldAndUpdateURL(data);
      });
    } else if (fieldData && typeof fieldData === 'object') {
      findRTEFieldAndUpdateURL(fieldData);
    }
  }
}

function findRTEFieldAndUpdateURL(fieldData:any) {
  const rteFields = findRTEFields(fieldData);

  rteFields.forEach((rteField:any) => {
    const edges = rteField?.embedded_itemsConnection?.edges;
    edges.forEach((edge:any) => {
      const node = edge.node;
      if (node?.url && node?.filename) {

        if (!node?.system?.uid) throw new Error('Asset UID not found in the response');

        updateAssetLink(rteField?.json, node.system.uid, node.url);
      }
    });
  });
}

function updateAssetLink(rteNode:any, assetUid:string, url:string) {
  if (!rteNode || typeof rteNode !== 'object') return;
  if (Array.isArray(rteNode)) {
    rteNode.forEach((child:any) => updateAssetLink(child, assetUid, url));
    return;
  }
  if (rteNode.attrs?.['asset-uid'] === assetUid) {
    rteNode.attrs['asset-link'] = url;
  }
  updateAssetLink(rteNode.children, assetUid, url);
}

function findRTEFields(fieldData: any, found: any[] = []): any[] {
  if (!fieldData || typeof fieldData !== 'object') return found;
  if (fieldData.embedded_itemsConnection) {
    found.push(fieldData);
    return found;
  }
  for (const key in fieldData) {
    findRTEFields(fieldData[key], found);
  }
  return found;
}
