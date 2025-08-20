import React from 'react';
import FormField from './FormField';
import SelectField from './SelectField';

const ThreeColumnBlock = ({ fields, customOptions = {}, requiredFields = [] }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {fields.map((column, colIndex) => (
        <div key={colIndex} className="space-y-4">
          {column.map(field => (
            customOptions[field] ? (
              <SelectField
                key={field}
                name={field}
                options={customOptions[field]}
                required={requiredFields.includes(field)}
              />
            ) : (
              <FormField
                key={field}
                name={field}
                required={requiredFields.includes(field)}
              />
            )
          ))}
        </div>
      ))}
    </div>
  );
};

export default ThreeColumnBlock;
