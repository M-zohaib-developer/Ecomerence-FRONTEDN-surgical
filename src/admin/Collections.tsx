/* Admin → Collections. List, safe delete and the 3-step form live in TaxonomyManager. */
import TaxonomyManager, { COLLECTION_CONFIG } from './TaxonomyManager';

export default function Collections() {
  return <TaxonomyManager cfg={COLLECTION_CONFIG} />;
}
