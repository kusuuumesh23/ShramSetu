export const LANGUAGES = [
  ['en', 'English', 'English'],
  ['hi', 'Hindi', 'हिन्दी'],
  ['bn', 'Bengali', 'বাংলা'],
  ['ta', 'Tamil', 'தமிழ்'],
  ['te', 'Telugu', 'తెలుగు'],
  ['ml', 'Malayalam', 'മലയാളം'],
  ['pa', 'Punjabi', 'ਪੰਜਾਬੀ'],
  ['ur', 'Urdu', 'اردو'],
  ['or', 'Odia', 'ଓଡ଼ିଆ'],
  ['as', 'Assamese', 'অসমীয়া'],
  ['ne', 'Nepali', 'नेपाली'],
  ['gu', 'Gujarati', 'ગુજરાતી'],
  ['mr', 'Marathi', 'मराठी'],
  ['kn', 'Kannada', 'ಕನ್ನಡ'],
  ['sa', 'Sanskrit', 'संस्कृतम्'],
  ['sd', 'Sindhi', 'सिन्धी'],
  ['kok', 'Konkani', 'कोंकणी'],
  ['mni', 'Manipuri', 'মৈতৈলোন্'],
  ['doi', 'Dogri', 'डोगरी'],
  ['mai', 'Maithili', 'मैथिली'],
  ['sat', 'Santali', 'ᱥᱟᱱᱛᱟᱲᱤ'],
  ['brx', 'Bodo', 'बड़ो'],
  ['ks', 'Kashmiri', 'کٲشُر']
] as const;

export type LangCode = (typeof LANGUAGES)[number][0];
