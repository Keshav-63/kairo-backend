import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

const pipelineApi = axios.create({
  baseURL: process.env.PIPELINE_API_URL,
});

const enrollVoiceInPipeline = async (name, audioPath, userId) => {
  const form = new FormData();
  form.append('name', name);
  form.append('user_id', userId);
  form.append('audio', fs.createReadStream(audioPath));

  const response = await pipelineApi.post('/enroll_voice', form, {
    headers: {
      ...form.getHeaders(),
    },
  });
  return response.data;
};

const queryPipeline = async (query, userId) => {
    const form = new FormData();
    form.append('query', query);
    form.append('user_id', userId);

    const response = await pipelineApi.post('/query', form, {
        headers: {
            ...form.getHeaders(),
        },
    });
    return response.data;
};


export { enrollVoiceInPipeline, queryPipeline };