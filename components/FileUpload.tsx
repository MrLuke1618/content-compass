import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFileUpload: (content: string | null) => void;
  disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, disabled }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDocx, setIsDocx] = useState(false);

  const handleFile = (file: File) => {
    setError(null);
    setFileName(null);
    setIsDocx(false);

    if (!file) return;

    const allowedTypes = [
      'text/plain', 
      'text/markdown', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Please upload .TXT, .MD, or .DOCX');
      onFileUpload(null);
      return;
    }

    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      setIsDocx(true);
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      onFileUpload(content);
    };
    reader.onerror = () => {
      setError('Failed to read file.');
      onFileUpload(null);
    };
    reader.readAsText(file);
  };

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    const file = event.dataTransfer.files[0];
    handleFile(file);
  }, [disabled]);

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        className={`relative flex justify-center items-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${disabled ? 'bg-gray-800/50 border-gray-600' : 'border-border-color hover:border-secondary hover:bg-secondary/10'}`}
      >
        <input 
          type="file" 
          className="absolute w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileChange}
          accept=".txt,.md,.docx"
          disabled={disabled}
        />
        <div className="text-center text-text-secondary">
          <i className="fa-solid fa-cloud-arrow-up text-2xl mb-1"></i>
          <p className="text-sm">Drag & drop or <span className="font-semibold text-secondary">browse files</span></p>
          <p className="text-sm">.TXT, .MD, .DOCX supported</p>
        </div>
      </div>
      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
      {fileName && (
          <div className="mt-2 text-center text-sm p-2 bg-background rounded-md border border-border-color text-text-secondary">
              <i className="fa-solid fa-file-lines mr-2"></i> 
              {fileName}
              {isDocx && <span className="text-xs text-yellow-400 ml-2">(Note: Only text will be extracted from .docx)</span>}
          </div>
      )}
    </div>
  );
};

export default FileUpload;