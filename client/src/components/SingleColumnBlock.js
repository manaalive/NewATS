import React from 'react';
import FormField from './FormField';

const SingleColumnBlock = ({ fields, requiredFields = [] }) => {
  return (
    <div className="space-y-4">
      {fields.map(field => (
        <FormField 
          key={field}
          name={field}
          required={requiredFields.includes(field)}
        />
      ))}
    </div>
  );
};

export default SingleColumnBlock;
