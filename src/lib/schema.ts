// Structured data. It only repeats what the page shows.
import { name, type Phone } from './specs.ts';
const HOME = 'https://sidebyphone.com/';
export const ORG = { '@type': 'Organization', '@id': `${HOME}#organization`, name: 'SideByPhone', url: HOME, logo: { '@type': 'ImageObject', url: `${HOME}logo.png`, width: 512, height: 512 }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: `${HOME}contact/`, availableLanguage: 'English' } };
export const SITE = { '@type': 'WebSite', '@id': `${HOME}#website`, name: 'SideByPhone', url: HOME, inLanguage: 'en-US', publisher: { '@id': ORG['@id'] } };
const phoneUrl = (c: Phone) => `${HOME}phones/${c.id}/`;
export const phoneRef = (c: Phone) => ({ '@type': 'Thing', name: name(c), url: phoneUrl(c) });
export const listSchema = (label: string, urls: [string, string][]) => ({ '@type': 'ItemList', name: label, numberOfItems: urls.length, itemListElement: urls.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: new URL(u, HOME).href })) });
/** The version we compare. The price is the maker's list price: nothing is sold here, so no seller or stock is claimed. */
export function phoneSchema(c: Phone, description: string) {
  const extra = ([['Screen size', c.display, 'in'], ['Battery', c.battery, 'mAh'], ['Storage', c.storage, 'GB'], ['RAM', c.ram, 'GB']] as const).filter(([, v]) => v).map(([n, value, unitText]) => ({ '@type': 'PropertyValue', name: n, value, unitText }));
  return {
    '@type': 'Product', '@id': `${phoneUrl(c)}#phone`, url: phoneUrl(c), name: name(c), description, ...(c.photo && { image: c.photo }), category: c.group,
    brand: { '@type': 'Brand', name: c.make }, model: c.model, weight: { '@type': 'QuantitativeValue', value: c.weight, unitCode: 'ONZ' },
    additionalProperty: extra, mainEntityOfPage: { '@id': `${phoneUrl(c)}#webpage` },
    ...(c.msrp != null && { offers: { '@type': 'AggregateOffer', lowPrice: c.msrp, priceCurrency: 'USD' } }),
  };
}
