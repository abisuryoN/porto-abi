/**
 * Every photograph bound into the teaching book, in the order it is turned to.
 *
 * The list is written out by hand because `public/` is copied to the server as-is:
 * the bundler never reads that folder, so there is nothing to glob at build time.
 * Drop a new photograph into `public/images/teaching/` and add its file name here
 * - the book picks up the extra leaf on the next build.
 *
 * Three files in that folder (`..._w (1).jpg`) are byte-for-byte copies of a photo
 * already listed below, so they are left out rather than bound twice.
 */
export const teachingPhotos = [
  'kegiatan-1.jpg',
  'kegiatan-2.jpg',
  'kegiatan-3.jpg',
  'kegiatan-4.jpg',
  'photo_6064575856287355744_w.jpg',
  'photo_6064575856287355745_w.jpg',
  'photo_6064575856287355746_w.jpg',
  'photo_6064575856287355747_w.jpg',
  'photo_6064575856287355750_w.jpg',
  'photo_6064575856287355751_w.jpg',
  'photo_6064575856287355752_w.jpg',
  'photo_6064575856287355753_w.jpg',
  'photo_6064575856287355754_w.jpg',
  'photo_6064575856287355755_w.jpg',
  'photo_6066827656101041454_w.jpg',
  'photo_6066827656101041455_w.jpg',
  'photo_6066827656101041456_w.jpg',
  'photo_6066827656101041457_w.jpg',
  'photo_6066827656101041459_w.jpg',
  'photo_6066827656101041460_w.jpg',
  'photo_6066827656101041461_w.jpg',
  'photo_6066827656101041462_w.jpg',
  'photo_6066827656101041463_w.jpg',
  'photo_6066827656101041464_w.jpg',
  'photo_6066827656101041465_w.jpg',
  'photo_6066827656101041466_w.jpg',
  'photo_6066827656101041467_w.jpg',
  'photo_6071000014965642272_w.jpg',
  'photo_6071000014965642273_w.jpg',
  'photo_6071000014965642274_w.jpg',
  'photo_6071000014965642275_w.jpg',
  'photo_6071000014965642409_w.jpg',
  'photo_6071000014965642410_w.jpg',
  'photo_6071000014965642411_w.jpg',
  'photo_6071000014965642412_w.jpg',
  'photo_6071000014965642413_w.jpg',
  'photo_6071000014965642414_w.jpg',
  'photo_6071000014965642415_w.jpg',
  'photo_6071000014965642416_w.jpg',
  'photo_6071000014965642417_w.jpg',
  'photo_6071000014965642418_w.jpg',
];
