import React from 'react';
import { Editor, EditorState, convertToRaw, convertFromRaw, ContentState, Modifier, AtomicBlockUtils } from 'draft-js';
import { RichUtils } from 'draft-js';
import 'draft-js/dist/Draft.css';
import './RichTextEditor.css';
import { Box, FormHelperText, ButtonGroup, Button } from '@mui/material';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import LinkIcon from '@mui/icons-material/Link';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import FormatClearIcon from '@mui/icons-material/FormatClear';
import TextIncreaseIcon from '@mui/icons-material/TextIncrease';
import TextDecreaseIcon from '@mui/icons-material/TextDecrease';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';

const RichTextEditor = ({ value, onChange, error, helperText }) => {
  const editorRef = React.useRef(null);
  const [forceSelection, setForceSelection] = React.useState(false);
  const [lastSelection, setLastSelection] = React.useState(null);
  const [editorState, setEditorState] = React.useState(() => {
    try {
      if (value) {
        const content = typeof value === 'string' ? JSON.parse(value) : value;
        if (content.blocks && Array.isArray(content.blocks)) {
          return EditorState.createWithContent(convertFromRaw(content));
        }
        return EditorState.createWithContent(
          ContentState.createFromText(content.text || content)
        );
      }
    } catch (e) {
      console.error('Error initializing editor:', e);
    }
    return EditorState.createEmpty();
  });

  const handleKeyCommand = (command, editorState) => {
    const newState = RichUtils.handleKeyCommand(editorState, command);
    if (newState) {
      handleChange(newState);
      return 'handled';
    }
    return 'not-handled';
  };

  // Maintain editor focus
  const focusEditor = React.useCallback(() => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
  }, []);

  // Handle selection updates
  React.useEffect(() => {
    if (forceSelection && lastSelection && editorState) {
      const newState = EditorState.forceSelection(editorState, lastSelection);
      setEditorState(newState);
      setForceSelection(false);
    }
  }, [forceSelection, lastSelection, editorState]);

  const handleChange = (newEditorState) => {
    setEditorState(newEditorState);
    const content = convertToRaw(newEditorState.getCurrentContent());
    onChange(content);
  };

  const toggleInlineStyle = (style, e) => {
    e.preventDefault();
    e.stopPropagation();
    const selection = editorState.getSelection();
    setLastSelection(selection);
    setForceSelection(true);
    setTimeout(() => {
      if (!selection.isCollapsed()) {
        let newState;
        // Handle font size changes differently
        if (style === 'FONT_SIZE_LARGE' || style === 'FONT_SIZE_SMALL') {
          // First remove any existing font size styles
          const contentState = editorState.getCurrentContent();
          let newContentState = contentState;
          
          // Remove all font size related styles
          ['FONT_SIZE_LARGE', 'FONT_SIZE_SMALL'].forEach(fontStyle => {
            if (editorState.getCurrentInlineStyle().has(fontStyle)) {
              newContentState = Modifier.removeInlineStyle(
                newContentState,
                selection,
                fontStyle
              );
            }
          });

          newState = EditorState.push(
            editorState,
            newContentState,
            'change-inline-style'
          );
          
          // Apply the new font size style
          newState = RichUtils.toggleInlineStyle(
            EditorState.forceSelection(newState, selection),
            style
          );
        } else {
          newState = RichUtils.toggleInlineStyle(
            EditorState.forceSelection(editorState, selection),
            style
          );
        }
        console.log('Applied styles:', newState.getCurrentInlineStyle());
        handleChange(newState);
      }
      focusEditor();
    }, 0);
  };

  const clearFormatting = (e) => {
    e.preventDefault();
    const selection = editorState.getSelection();
    if (!selection.isCollapsed()) {
      const contentState = editorState.getCurrentContent();
      const newContentState = Modifier.removeInlineStyle(
        contentState,
        selection,
        editorState.getCurrentInlineStyle()
      );
      const newEditorState = EditorState.push(
        editorState,
        newContentState,
        'change-inline-style'
      );
      handleChange(newEditorState);
    }
  };

  const toggleBlockType = (type, e) => {
    e.preventDefault();
    e.stopPropagation();
    setForceSelection(true);
    setTimeout(() => {
      const newState = RichUtils.toggleBlockType(editorState, type);
      handleChange(newState);
      focusEditor();
    }, 0);
  };

  const handleUndo = (e) => {
    e.preventDefault();
    const newState = EditorState.undo(editorState);
    handleChange(newState);
  };

  const handleRedo = (e) => {
    e.preventDefault();
    const newState = EditorState.redo(editorState);
    handleChange(newState);
  };

  const promptForLink = (e) => {
    e.preventDefault();
    const url = window.prompt('Enter the URL:');
    if (url) {
      const contentState = editorState.getCurrentContent();
      const contentStateWithEntity = contentState.createEntity(
        'LINK',
        'MUTABLE',
        { url }
      );
      const entityKey = contentStateWithEntity.getLastCreatedEntityKey();
      const newEditorState = EditorState.set(editorState, {
        currentContent: contentStateWithEntity
      });
      handleChange(
        RichUtils.toggleLink(
          newEditorState,
          newEditorState.getSelection(),
          entityKey
        )
      );
    }
  };

  const currentStyle = editorState.getCurrentInlineStyle();
  const selection = editorState.getSelection();
  const blockType = editorState
    .getCurrentContent()
    .getBlockForKey(selection.getStartKey())
    .getType();

  return (
    <Box 
      onClick={focusEditor}
      sx={{ 
        border: error ? '2px solid #d32f2f' : '1px solid rgba(0, 0, 0, 0.23)',
        borderRadius: '4px',
        padding: '8.5px 14px',
        '&:hover': {
          borderColor: error ? '#d32f2f' : 'rgba(0, 0, 0, 0.87)'
        },
        minHeight: '200px',
        cursor: 'text',
        backgroundColor: 'background.paper',
        boxShadow: error ? '0 0 0 1px #d32f2f' : 'none'
      }}
    >
      <ButtonGroup sx={{ mb: 1, gap: 1, flexWrap: 'wrap' }}>
        {/* Text Formatting Group */}
        <Button 
          size="small" 
          onClick={(e) => toggleInlineStyle('BOLD', e)}
          startIcon={<FormatBoldIcon />}
          title="Bold (Ctrl+B)"
          variant={currentStyle.has('BOLD') ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleInlineStyle('ITALIC', e)}
          startIcon={<FormatItalicIcon />}
          title="Italic (Ctrl+I)"
          variant={currentStyle.has('ITALIC') ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleInlineStyle('UNDERLINE', e)}
          startIcon={<FormatUnderlinedIcon />}
          title="Underline (Ctrl+U)"
          variant={currentStyle.has('UNDERLINE') ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={clearFormatting}
          startIcon={<FormatClearIcon />}
          title="Clear Formatting"
          variant="outlined"
        />

        {/* Alignment Group */}
        <Button 
          size="small" 
          onClick={(e) => toggleBlockType('left-align', e)}
          startIcon={<FormatAlignLeftIcon />}
          title="Align Left"
          variant={blockType === 'left-align' ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleBlockType('center-align', e)}
          startIcon={<FormatAlignCenterIcon />}
          title="Align Center"
          variant={blockType === 'center-align' ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleBlockType('right-align', e)}
          startIcon={<FormatAlignRightIcon />}
          title="Align Right"
          variant={blockType === 'right-align' ? 'contained' : 'outlined'}
        />

        {/* Lists Group */}
        <Button 
          size="small" 
          onClick={(e) => toggleBlockType('unordered-list-item', e)}
          startIcon={<FormatListBulletedIcon />}
          title="Bulleted List"
          variant={blockType === 'unordered-list-item' ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleBlockType('ordered-list-item', e)}
          startIcon={<FormatListNumberedIcon />}
          title="Numbered List"
          variant={blockType === 'ordered-list-item' ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleBlockType('blockquote', e)}
          startIcon={<FormatQuoteIcon />}
          title="Blockquote"
          variant={blockType === 'blockquote' ? 'contained' : 'outlined'}
        />

        {/* Font Size/Color Group */}
        <Button 
          size="small" 
          onClick={(e) => toggleInlineStyle('FONT_SIZE_LARGE', e)}
          startIcon={<TextIncreaseIcon />}
          title="Increase Font Size"
          variant={currentStyle.has('FONT_SIZE_LARGE') ? 'contained' : 'outlined'}
        />
        <Button 
          size="small" 
          onClick={(e) => toggleInlineStyle('FONT_SIZE_SMALL', e)}
          startIcon={<TextDecreaseIcon />}
          title="Decrease Font Size"
          variant={currentStyle.has('FONT_SIZE_SMALL') ? 'contained' : 'outlined'}
        />

        {/* Media Group */}
        {/* History Group */}
      </ButtonGroup>
      <Editor
        ref={editorRef}
        editorState={editorState}
        onChange={handleChange}
        handleKeyCommand={handleKeyCommand}
      />
      {helperText && <FormHelperText error={error}>{helperText}</FormHelperText>}
    </Box>
  );
};

export default RichTextEditor;
