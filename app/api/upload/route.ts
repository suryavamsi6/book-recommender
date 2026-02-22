import { NextRequest, NextResponse } from 'next/server';
import { parseHardcoverExport } from '@/lib/parser';
import { generateRecommendations } from '@/lib/recommender';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    const text = await file.text();
    const userBooks = parseHardcoverExport(text);
    
    // Generate recommendations based on the parsed books
    const recommendations = await generateRecommendations(userBooks);

    return NextResponse.json({ 
      userBooks: userBooks.slice(0, 10), // Limit returned books for performance/display
      recommendations 
    });
    
  } catch (error) {
    console.error('Error processing upload:', error);
    return NextResponse.json(
      { error: 'Failed to process file' },
      { status: 500 }
    );
  }
}
