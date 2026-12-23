import { name, role, pathFor, socials, screen } from './projectsData.js'
import { certifications } from './certifications.js'

export const base = 'https://www.abisuryo.web.id'
const escape = str => str.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')

export function pageTags(en, p) {
  const lang = en ? 'en' : 'id'
  const url = base + pathFor(en, p?.slug)
  const title = p ? p.title + ' | ' + name : name + ' — ' + role
  const desc = p?.summary || (en
    ? `Abi Suryo Negoro, ${role} in Bogor. Explore PHP, Laravel and MySQL projects, internships, teaching experience and certifications.`
    : `Abi Suryo Negoro, ${role} di Bogor. Telusuri proyek PHP, Laravel, dan MySQL, pengalaman magang dan mengajar, serta sertifikasi.`)
  const image = base + (p ? screen(p) : '/images/og-image.jpg?v=20261219')
  const person = {
    '@type':'Person', '@id':base+'/#person', name, jobTitle:role, url:base+'/',
    image:base+'/images/profile.png', sameAs:[socials.github.href, socials.linkedin.href],
    knowsAbout:['PHP','Laravel','CodeIgniter','React','MySQL','JavaScript','Backend Development','CRUD Operations','Database Management','Role-Based Access Control (RBAC)','Functional Testing','Debugging'],
    hasCredential:p ? undefined : certifications.map(cert => ({
      '@type':'EducationalOccupationalCredential',
      name:cert.title, identifier:cert.number, datePublished:cert.issued,
      publisher:{'@type':'Organization', name:cert.issuer},
      ...((cert.pdf || cert.originalImage) && { url:base+(cert.pdf || cert.originalImage) }),
    })),
    affiliation:{'@type':'CollegeOrUniversity',name:'Universitas Indraprasta PGRI'},
  }
  const data = {
    '@context':'https://schema.org',
    '@graph':[person, {
      '@type':p ? 'Article' : 'ProfilePage', '@id':url+'#page', url, inLanguage:lang,
      name:title, description:desc, image, author:{'@id':person['@id']},
      ...(p ? { headline:title, about:{'@type':'SoftwareApplication', name:p.title} } : { mainEntity:{'@id':person['@id']} }),
    }],
  }
  const tags = [
    '<title>'+escape(title)+'</title>',
    '<meta name="description" content="'+escape(desc)+'">',
    '<link rel="canonical" href="'+url+'">',
    ...['id','en','x-default'].map(code=>'<link rel="alternate" hreflang="'+code+'" href="'+base+pathFor(code==='en',p?.slug)+'">'),
    '<meta property="og:type" content="'+(p?'article':'profile')+'">',
    '<meta property="og:site_name" content="'+name+'">',
    '<meta property="og:locale" content="'+(en?'en_US':'id_ID')+'">',
    '<meta property="og:locale:alternate" content="'+(en?'id_ID':'en_US')+'">',
    '<meta property="og:url" content="'+url+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...Object.entries({ title, description:desc, image, 'image:alt':p?.alt || name }).flatMap(([key,value])=>[
      '<meta property="og:'+key+'" content="'+escape(value)+'">',
      '<meta name="twitter:'+key+'" content="'+escape(value)+'">',
    ]),
    '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>',
  ]
  return tags.map(tag => tag.replace(/^<(meta|link|script) /, '<$1 data-page-meta '))
}
