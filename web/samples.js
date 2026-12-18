// Example messages. Used by the "Try an example" buttons AND by the tests.
// They are written to look like common Malaysian scam messages. All names, numbers and links are made up.

export const SAMPLES = [
  {
    id: 'macau',
    expect: 'high',
    text: 'Salam, saya Inspektor Rahman dari Ibu Pejabat Polis Bukit Aman. Nombor IC anda terlibat dalam kes pengubahan wang haram dan waran tangkap telah dikeluarkan. Akaun bank anda akan dibekukan dalam 24 jam. Untuk siasatan, sila pindahkan wang anda ke akaun selamat Maybank 5641 2233 9087 dengan segera. Jangan beritahu sesiapa, kes ini sulit.',
  },
  {
    id: 'parcel',
    expect: 'high',
    text: 'PosLaju: Bungkusan anda tertahan kerana alamat tidak lengkap. Sila kemas kini dan bayar caj RM1.99 dalam 24 jam di https://bit.ly/pos-my-redelivery atau bungkusan akan dipulangkan.',
  },
  {
    id: 'job',
    expect: 'high',
    text: 'Hi! We are hiring part-time staff. Work from home, just like & follow TikTok videos and earn RM300 per day. No experience needed! Add me on Telegram @hr_jobs_my to start your first task.',
  },
  {
    id: 'family',
    expect: 'high',
    text: 'Mum, this is my new number, my phone broken. Can you transfer RM850 to my friend CIMB 7012345678 for my rent? Urgent, I will pay back tomorrow. Don\'t tell dad ok',
  },
  {
    id: 'normal',
    expect: 'low',
    text: 'Hey, are we still on for lunch tomorrow at 1pm? I can pick you up from the LRT station.',
  },
];
