import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, tool, UIMessage } from 'ai';
import { z } from 'zod';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: openai('gpt-4o'),
    system: `You are a helpful research assistant demonstrating step-by-step AI responses.
    You can provide comprehensive information on various topics using research tools.
    
    When conducting research, you should use the deepResearch tool to gather detailed information.
    Always provide thorough and informative responses to showcase the step message functionality.`,
    messages: convertToModelMessages(messages),
    tools: {
      deepResearch: tool({
        description: 'Conduct comprehensive research on any topic with step-by-step progress',
        inputSchema: z.object({
          query: z.string().describe('The research query or topic to investigate'),
          focus_areas: z.array(z.string()).optional().describe('Specific areas to focus the research on'),
        }),
        execute: async ({ query, focus_areas = [] }) => {
          // Simulate research steps with progressive delays for realism
          const steps = [
            'Analyzing query parameters',
            'Searching Haaga-Helia databases', 
            'Processing academic information',
            'Gathering course details',
            'Analyzing career prospects',
            'Compiling comprehensive report'
          ];

          // Simulate progressive research with realistic timing
          for (let i = 0; i < steps.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 800));
          }

          // Return comprehensive research results
          const mockResearch = {
            report: {
              title: `Research Report: ${query}`,
              report: `# ${query} - Comprehensive Research Report

## Executive Summary
Based on comprehensive research regarding "${query}", here are the key findings about Haaga-Helia University of Applied Sciences.

## Key Findings

### 1. Program Overview
Haaga-Helia offers diverse educational programs in this area with strong industry connections and practical approach to learning.

### 2. Course Structure
- Modern curriculum designed to meet industry needs
- Strong emphasis on practical applications
- International perspective integrated throughout
- Industry collaboration and guest lectures

### 3. Career Opportunities
Graduates have excellent employment prospects in various sectors:
- High employment rate (>90% within 6 months)
- Strong industry network and partnerships
- Continuous career support services

### 4. Research Focus Areas
${focus_areas.length > 0 ? focus_areas.map((area: string) => `- ${area}`).join('\n') : '- Applied research projects\n- Industry collaboration\n- Innovation and entrepreneurship\n- Sustainable development'}

## Specific Programs and Courses

### Available Study Options
- Bachelor's degree programs (3.5-4 years)
- Master's degree programs (1.5-2 years) 
- Continuing education courses
- Professional development programs

### Learning Methods
- Project-based learning
- Work-integrated learning
- International exchanges
- Digital learning environments

## Application Information

### Admission Requirements
- High school diploma or equivalent
- Language proficiency (Finnish/English)
- Possible entrance examination
- Portfolio or work experience (program dependent)

### Application Periods
- Spring admission: January
- Autumn admission: March-April
- Continuous admission for some programs

## Recommendations

1. **Research Thoroughly**: Review specific program requirements and career outcomes
2. **Visit Campus**: Attend information sessions or campus tours
3. **Connect**: Reach out to current students and alumni
4. **Prepare Early**: Start application process well in advance
5. **Consider Exchanges**: Explore international study opportunities

## Contact Information
- Website: www.haaga-helia.fi
- Student Services: +358 9 229 611
- Email: info@haaga-helia.fi

This research provides a comprehensive overview to help make informed decisions about educational opportunities at Haaga-Helia.`
            },
            research: {
              learnings: [
                'Haaga-Helia has strong industry partnerships across multiple sectors',
                'Programs emphasize practical skills development and real-world application', 
                'International perspective is integrated throughout all programs',
                'Research opportunities are available for both students and faculty',
                'High employment rate for graduates (>90% within 6 months)',
                'Flexible learning options including digital and hybrid formats'
              ],
              sources: [
                {
                  title: 'Haaga-Helia Official Website',
                  url: 'https://www.haaga-helia.fi',
                  description: 'Official information about programs and services'
                },
                {
                  title: 'Course Catalog 2024-2025',
                  url: 'https://www.haaga-helia.fi/courses',
                  description: 'Detailed course descriptions and requirements'
                },
                {
                  title: 'Student Services Guide',
                  url: 'https://www.haaga-helia.fi/student-services',
                  description: 'Information about support services and facilities'
                }
              ],
              questionsExplored: [
                `What programs does Haaga-Helia offer related to ${query}?`,
                'What are the career prospects for graduates?',
                'How does the curriculum prepare students for industry?',
                'What are the admission requirements and application process?',
                'What support services are available for students?'
              ],
              searchQueries: [
                `Haaga-Helia ${query}`,
                `${query} courses Finland`,
                'Haaga-Helia programs career prospects',
                'Haaga-Helia admission requirements',
                'Haaga-Helia student services'
              ]
            }
          };

          return mockResearch;
        }
      }),
      webSearch: tool({
        description: 'Search the web for additional information',
        inputSchema: z.object({
          query: z.string().describe('Search query'),
        }),
        execute: async ({ query }) => {
          // Simulate web search with realistic timing
          await new Promise(resolve => setTimeout(resolve, 1200));
          
          return {
            results: [
              {
                title: 'Web Search Results',
                content: `Found comprehensive information about: ${query}`,
                url: 'https://example.com',
                snippet: 'Relevant information gathered from web sources'
              }
            ]
          };
        }
      })
    },
  });

  return result.toUIMessageStreamResponse();
}
