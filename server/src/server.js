import mongoose from 'mongoose';
import { createApp } from './app.js';
import { config } from './config.js';
import { connectDatabase, initializeContent } from './db.js';

if (config.database) {
  try {
    await connectDatabase(config.database, config.production ? 'motobond_demo' : undefined);
    if (!config.production) await initializeContent();
  } catch (error) {
    await mongoose.disconnect().catch(() => {});
    if (config.production) {
      console.error('Database startup failed:', error.name);
      process.exit(1);
    }
    console.warn('MongoDB is unavailable. The landing page can load, but enquiry and portal APIs are unavailable.');
  }
} else {
  console.warn('MONGODB_URI is unset. The landing page can load, but enquiry and portal APIs are unavailable.');
}

const server = createApp().listen(config.port, config.host, () => console.log('Motobond API listening on http://' + config.host + ':' + config.port));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}
