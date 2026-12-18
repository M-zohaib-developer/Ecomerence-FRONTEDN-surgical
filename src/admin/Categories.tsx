/* Admin → Categories. List, safe delete and the 3-step form live in TaxonomyManager. */
import TaxonomyManager, { CATEGORY_CONFIG } from './TaxonomyManager';

export default function Categories() {
  return <TaxonomyManager cfg={CATEGORY_CONFIG} />;
}
