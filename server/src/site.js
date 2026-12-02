import express from 'express';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import mongoose from 'mongoose';
import { config } from './config.js';
import { Product } from './models.js';
import { publicPages, metadata } from '../../shared/metadata.js';
import { catalogSeed } from '../../shared/content.js';
import { story } from '../../shared/story.js';
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function mountSite(app, directory) {
  const html=readFileSync(join(directory,'index.html'),'utf8');
  const publicCatalogue={status:'active',inventoryOnly:{$ne:true}};
  app.get('/robots.txt',(_req,res)=>res.type('text/plain').send('User-agent: *\nDisallow: /admin\nDisallow: /employee\nDisallow: /api/\n'+(config.publicOrigin?'Sitemap: '+config.publicOrigin+'/sitemap.xml\n':'')));
  app.get('/sitemap.xml',async (_req,res)=>{
    if(!config.publicOrigin) return res.status(503).type('text/plain').send('Configure PUBLIC_SITE_URL.');
    if(mongoose.connection.readyState!==1) return res.sendStatus(503);
    const slugs=await Product.distinct('slug',publicCatalogue);
    const paths=[...Object.keys(publicPages),...slugs.map(slug=>'/products/'+slug)];
    res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+escape(config.publicOrigin+path)+'</loc></url>').join('')+'</urlset>');
  });
  app.use(express.static(directory,{index:false,fallthrough:true}));
  app.get([...Object.keys(publicPages),'/products/:slug','/admin','/admin/*segment','/employee','/employee/*segment'],async(req,res)=>{
    let product;
    if(req.params.slug) {
      product = mongoose.connection.readyState===1 ? await Product.findOne({...publicCatalogue,slug:req.params.slug}).select('name description').lean() : catalogSeed(story).find(p=>p.slug===req.params.slug);
      if(!product) res.status(mongoose.connection.readyState===1?404:503);
    }
    const {title,description,portal}=metadata(req.path,product);
    if(portal) res.set({'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'});
    const url=config.publicOrigin+req.path;
    const tags=[['name','description',description],['property','og:description',description],['property','og:title',title]];
    if(config.publicOrigin) tags.push(['property','og:url',url],['property','og:image',config.publicOrigin+'/assets/hero-tape-rolls.webp']);
    if(process.env.GOOGLE_SITE_VERIFICATION) tags.push(['name','google-site-verification',process.env.GOOGLE_SITE_VERIFICATION]);
    const extra=tags.map(([a,k,v])=>'<meta '+a+'="'+k+'" content="'+escape(v)+'">').join('\n')+
      (config.publicOrigin && !portal?'<link rel="canonical" href="'+escape(url)+'">':'');
    const markup=html.replace(/<meta (?:name="description"|property="og:(?:title|description|url|image)")\s+[^>]*>/g,'')
      .replace(/<link rel="canonical"[^>]*>/g,'').replace(/<title>.*?<\/title>/,()=>'<title>'+escape(title)+'</title>').replace('</head>',()=>extra+'</head>');
    res.type('html').send(markup);
  });
}
