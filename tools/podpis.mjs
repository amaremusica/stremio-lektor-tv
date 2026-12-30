// Podpis pakietu .wgt (author-signature.xml, signature1.xml) bez Tizen Studio. Klucze i certyfikaty: pliki PEM spoza repozytorium.
import crypto from 'node:crypto';
const PROP = { AuthorSignature: 'aXbSAVgmAz0GsBUeZ1UmNDRrxkWhDUVGb45dZcNRq429wX3X+x6kaXT3NdNDTSNVTU+ypkysPMGvQY10fG1EWQ==', DistributorSignature: '/r5npk2VVA46QFJnejgONBEh4BWtjrtu9x/IFeLksjWyGmB/cMWKSJWQl7aU3YRQRZ3AesG8gF7qGyvKX9Snig==' };
const lam = (s) => s.replace(/(.{76})(?=.)/g, '$1\n');
const NS = 'http://www.w3.org/2000/09/xmldsig#', SHA = 'http://www.w3.org/2001/04/xmlenc#sha512';
const ref = (uri, d, tr) => `<Reference URI="${uri}">\n${tr ? '<Transforms>\n<Transform Algorithm="http://www.w3.org/2006/12/xml-c14n11"></Transform>\n</Transforms>\n' : ''}<DigestMethod Algorithm="${SHA}"></DigestMethod>\n<DigestValue>${lam(d)}</DigestValue>\n</Reference>\n`;
// Ten zapis jest już w postaci kanonicznej; brakuje mu tylko przestrzeni nazw odziedziczonej po <Signature>.
export const kanon = (si) => si.replace('<SignedInfo>', `<SignedInfo xmlns="${NS}">`);
export function podpis(id, pliki, klucz, certy) {
  const si = '<SignedInfo>\n<CanonicalizationMethod Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"></CanonicalizationMethod>\n<SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha512"></SignatureMethod>\n' +
    pliki.map((f) => ref(encodeURIComponent(f.name), crypto.createHash('sha512').update(f.data).digest('base64'))).join('') + ref('#prop', PROP[id], true) + '</SignedInfo>';
  const war = crypto.createSign('RSA-SHA512').update(kanon(si)).sign(klucz, 'base64');
  const rola = id === 'AuthorSignature' ? 'author' : 'distributor';
  const w = (n, tag, uri) => `<SignatureProperty Id="${n}" Target="#${id}"><dsp:${tag}${uri ? ` URI="http://www.w3.org/ns/widgets-digsig#${uri}"` : ''}></dsp:${tag}></SignatureProperty>`;
  return `<Signature xmlns="${NS}" Id="${id}">\n${si}\n<SignatureValue>\n${lam(war)}\n</SignatureValue>\n<KeyInfo>\n<X509Data>\n${certy.map((c) => `<X509Certificate>\n${lam(c.raw.toString('base64'))}\n</X509Certificate>`).join('\n')}\n</X509Data>\n</KeyInfo>\n<Object Id="prop"><SignatureProperties xmlns:dsp="http://www.w3.org/2009/xmldsig-properties">${w('profile', 'Profile', 'profile')}${w('role', 'Role', 'role-' + rola)}${w('identifier', 'Identifier')}</SignatureProperties></Object>\n</Signature>\n`;
}
// Sprawdza podpis i skróty wszystkich plików. dane(nazwa) zwraca bajty pliku.
export function sprawdz(xml, dane) {
  const si = xml.slice(xml.indexOf('<SignedInfo>'), xml.indexOf('</SignedInfo>') + 13);
  const cert = new crypto.X509Certificate(Buffer.from(/<X509Certificate>([\s\S]*?)</.exec(xml)[1].replace(/\s/g, ''), 'base64'));
  const ok = crypto.createVerify('RSA-SHA512').update(kanon(si)).verify(cert.publicKey, /<SignatureValue>([\s\S]*?)</.exec(xml)[1].replace(/\s/g, ''), 'base64');
  const zle = [...si.matchAll(/<Reference URI="([^"#]+)">[\s\S]*?<DigestValue>([\s\S]*?)</g)].filter((m) => crypto.createHash('sha512').update(dane(decodeURIComponent(m[1]))).digest('base64') !== m[2].replace(/\s/g, '')).map((m) => m[1]);
  return { podpis: ok, plikow: (si.match(/<Reference /g) || []).length - 1, zle };
}
