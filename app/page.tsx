'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/ui/file-upload';
import { Book, Recommendation } from '@/lib/types';
import { Upload, BookOpen, Star, Loader2 } from 'lucide-react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [userBooks, setUserBooks] = useState<Book[]>([]);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      setRecommendations(data.recommendations);
      setUserBooks(data.userBooks);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to process file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Book Recommender
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Upload your Hardcover.app export to get personalized reading suggestions.
          </p>
        </header>

        <section className="mb-12 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Upload className="w-6 h-6 text-blue-500" />
            Import Library
          </h2>
          <div className="space-y-4">
            <FileUpload onFileSelect={handleFileSelect} />
            <div className="flex justify-end">
              <button
                onClick={handleUpload}
                disabled={!file || loading}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'Analyzing...' : 'Get Recommendations'}
              </button>
            </div>
          </div>
        </section>

        {recommendations.length > 0 && (
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-500" />
                Recommended for You
              </h2>
              <span className="text-sm text-gray-500">
                Based on {userBooks.length} books you've read
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.map((book, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100 dark:border-gray-700"
                >
                  <div className="flex gap-4">
                    {book.coverUrl && (
                      <div className="flex-shrink-0 w-24 h-36 bg-gray-200 dark:bg-gray-700 rounded-md overflow-hidden">
                        <img
                          src={book.coverUrl}
                          alt={`Cover of ${book.title}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-2">
                          {book.title}
                        </h3>
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs font-bold rounded-full whitespace-nowrap ml-2">
                          {(book.score * 100).toFixed(0)}% Match
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 font-medium">
                        by {book.author}
                      </p>
                      
                      <div className="mb-4">
                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                          "{book.reason}"
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-auto">
                        {book.genres?.map((genre, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
