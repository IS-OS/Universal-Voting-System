import React, { useState } from 'react';

const PetitionForm = ({ onCreate }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(title, description, parseInt(duration));
    setTitle('');
    setDescription('');
    setDuration('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create Petition</h2>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      ></textarea>
      <input
        type="number"
        placeholder="Duration (seconds)"
        value={duration}
        onChange={(e) => setDuration(e.target.value)}
        required
      />
      <button type="submit">Submit</button>
    </form>
  );
};

export default PetitionForm;