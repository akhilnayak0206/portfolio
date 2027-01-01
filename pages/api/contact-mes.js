import axios from 'axios';
import { SECRET_API_CALLED, CHAT_ID } from '../../config/index';

// A full minute of recorded voice is about 2.6 MB once encoded.
export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

// Sends the recording through the same Telegram bot as the text.
const sendVoice = (voice, name) => {
  if (!/\/sendMessage(?=$|[/?])/.test(SECRET_API_CALLED)) throw new Error('Voice delivery needs a Telegram sendMessage address');
  const bytes = Buffer.from(voice, 'base64');
  if (bytes.toString('latin1', 0, 4) !== 'RIFF') throw new Error('Not a recording');

  const form = new FormData();
  form.append('chat_id', CHAT_ID);
  form.append('caption', `Voice message from ${String(name).slice(0, 80)}`);
  form.append('document', new Blob([bytes], { type: 'audio/wav' }), 'voice-message.wav');
  return axios.post(SECRET_API_CALLED.replace('/sendMessage', '/sendDocument'), form, { timeout: 9000 });
};

// eslint-disable-next-line import/no-anonymous-default-export
export default async (req, res) => {
  try {
    // Without these the message would go nowhere, so never report it as sent.
    if (!SECRET_API_CALLED || !CHAT_ID) throw new Error('Message delivery is not configured');

    const { name, email, comment, voice } = req.body;

    // Deliver first, then answer. Vercel can stop the function once it has replied.
    if (voice) await sendVoice(voice, name);
    await axios.post(
      SECRET_API_CALLED,
      {
        chat_id: CHAT_ID,
        text: `
            Portfolio Website \n
            Message from ${name} \n
            ${new Date()} : ${req.headers.host} \n
            deviceId: ${req.headers['user-agent']},  \n
            origin: ${req.headers.referer},  \n
            email: ${email} \n
            voice: ${voice ? 'yes, sent just before this' : 'no'} \n
            comment: ${comment}
            `,
      },
      { timeout: 8000 }
    );
    res.status(200).json({});
  } catch (err) {
    console.log(err.message);
    res.status(502).json({ error: 'Message not delivered' });
  }
};
