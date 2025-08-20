import React, { useState } from 'react';
import { 
  TextField,
  Button,
  Select,
  MenuItem,
  Box,
  InputAdornment
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

const FilterToolbar = ({ 
  onSearch,
  onFilter,
  onReset,
  filterOptions = [],
  initialFilters = {}
}) => {
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState(initialFilters);

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
  };

  const handleFilterChange = (field, value) => {
    const newFilters = {
      ...filters,
      [field]: value
    };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch(searchText);
  };

  const handleReset = () => {
    setSearchText('');
    setFilters(initialFilters);
    if (onReset) onReset();
  };

  return (
    <Box 
      component="form"
      onSubmit={handleSearchSubmit}
      sx={{
        display: 'flex',
        gap: 2,
        p: 2,
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        position: 'sticky',
        top: 0,
        zIndex: 1
      }}
    >
      <TextField
        variant="outlined"
        size="small"
        placeholder="Search..."
        value={searchText}
        onChange={handleSearchChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{ flex: 1 }}
      />

      {filterOptions.map((option) => (
        <Select
          key={option.field}
          value={filters[option.field] || ''}
          onChange={(e) => handleFilterChange(option.field, e.target.value)}
          size="small"
          displayEmpty
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All {option.label}</MenuItem>
          {option.values.map((value, index) => (
            <MenuItem key={value} value={value}>
              {option.valueLabels?.[index] || value}
            </MenuItem>
          ))}
        </Select>
      ))}

      <Button 
        type="submit" 
        variant="contained"
        size="small"
      >
        Apply
      </Button>
      <Button 
        variant="outlined"
        size="small"
        onClick={handleReset}
      >
        Reset
      </Button>
    </Box>
  );
};

export default FilterToolbar;
