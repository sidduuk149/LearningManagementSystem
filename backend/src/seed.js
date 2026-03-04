const db = require('./config/db');

async function seed() {
  try {
    console.log('Starting database seed...');

    // Clear existing data (optional - remove if you want to keep existing data)
    await db('video_progress').del();
    await db('videos').del();
    await db('sections').del();
    await db('subjects').del();

    console.log('Inserting sample subjects...');

    // Insert subjects
    const [subject1] = await db('subjects').insert({
      title: 'Introduction to Web Development',
      slug: 'intro-web-development',
      description: 'Learn the basics of HTML, CSS, and JavaScript to build modern websites.',
      is_published: true
    });

    const [subject2] = await db('subjects').insert({
      title: 'React.js Fundamentals',
      slug: 'react-fundamentals',
      description: 'Master React.js - the popular JavaScript library for building user interfaces.',
      is_published: true
    });

    const [subject3] = await db('subjects').insert({
      title: 'Node.js Backend Development',
      slug: 'nodejs-backend',
      description: 'Build scalable backend applications with Node.js and Express.',
      is_published: true
    });

    console.log('Inserting sections for subject 1...');

    // Sections for Web Development
    const [section1] = await db('sections').insert({
      subject_id: subject1,
      title: 'HTML Basics',
      order_index: 0
    });

    const [section2] = await db('sections').insert({
      subject_id: subject1,
      title: 'CSS Fundamentals',
      order_index: 1
    });

    console.log('Inserting videos for section 1...');

    // Videos for HTML Basics
    await db('videos').insert([
      {
        section_id: section1,
        title: 'Introduction to HTML',
        description: 'Learn what HTML is and how it structures web pages.',
        youtube_url: 'https://www.youtube.com/watch?v=qz0aGYrrlhU',
        youtube_video_id: 'qz0aGYrrlhU',
        order_index: 0,
        duration_seconds: 600
      },
      {
        section_id: section1,
        title: 'HTML Document Structure',
        description: 'Understanding the basic structure of an HTML document.',
        youtube_url: 'https://www.youtube.com/watch?v=UB1O30fR-EE',
        youtube_video_id: 'UB1O30fR-EE',
        order_index: 1,
        duration_seconds: 480
      },
      {
        section_id: section1,
        title: 'Common HTML Elements',
        description: 'Learn about headings, paragraphs, links, and images.',
        youtube_url: 'https://www.youtube.com/watch?v=Wm6CUkswsNw',
        youtube_video_id: 'Wm6CUkswsNw',
        order_index: 2,
        duration_seconds: 720
      }
    ]);

    console.log('Inserting videos for section 2...');

    // Videos for CSS Fundamentals
    await db('videos').insert([
      {
        section_id: section2,
        title: 'Introduction to CSS',
        description: 'Learn how to style your HTML pages with CSS.',
        youtube_url: 'https://www.youtube.com/watch?v=yfoY53QXEnI',
        youtube_video_id: 'yfoY53QXEnI',
        order_index: 0,
        duration_seconds: 540
      },
      {
        section_id: section2,
        title: 'CSS Selectors',
        description: 'Master CSS selectors to target specific elements.',
        youtube_url: 'https://www.youtube.com/watch?v=l1mER1bV0N0',
        youtube_video_id: 'l1mER1bV0N0',
        order_index: 1,
        duration_seconds: 600
      }
    ]);

    console.log('Inserting sections for subject 2...');

    // Sections for React
    const [section3] = await db('sections').insert({
      subject_id: subject2,
      title: 'Getting Started with React',
      order_index: 0
    });

    const [section4] = await db('sections').insert({
      subject_id: subject2,
      title: 'React Components',
      order_index: 1
    });

    console.log('Inserting videos for React sections...');

    // Videos for React
    await db('videos').insert([
      {
        section_id: section3,
        title: 'What is React?',
        description: 'Introduction to React and its core concepts.',
        youtube_url: 'https://www.youtube.com/watch?v=w7ejDZ8SWv8',
        youtube_video_id: 'w7ejDZ8SWv8',
        order_index: 0,
        duration_seconds: 480
      },
      {
        section_id: section3,
        title: 'Setting Up React Environment',
        description: 'Learn how to set up a React development environment.',
        youtube_url: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM',
        youtube_video_id: 'Tn6-PIqc4UM',
        order_index: 1,
        duration_seconds: 600
      },
      {
        section_id: section4,
        title: 'Creating Your First Component',
        description: 'Build your first React component from scratch.',
        youtube_url: 'https://www.youtube.com/watch?v=9U3IhLAnSxM',
        youtube_video_id: '9U3IhLAnSxM',
        order_index: 0,
        duration_seconds: 540
      }
    ]);

    console.log('Inserting sections for subject 3...');

    // Sections for Node.js
    const [section5] = await db('sections').insert({
      subject_id: subject3,
      title: 'Node.js Basics',
      order_index: 0
    });

    console.log('Inserting videos for Node.js sections...');

    await db('videos').insert([
      {
        section_id: section5,
        title: 'Introduction to Node.js',
        description: 'Learn what Node.js is and why it is popular.',
        youtube_url: 'https://www.youtube.com/watch?v=TlB_eWDSMt4',
        youtube_video_id: 'TlB_eWDSMt4',
        order_index: 0,
        duration_seconds: 660
      },
      {
        section_id: section5,
        title: 'Building a Simple Server',
        description: 'Create your first HTTP server with Node.js.',
        youtube_url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
        youtube_video_id: 'Oe421EPjeBE',
        order_index: 1,
        duration_seconds: 720
      }
    ]);

    console.log('Seed completed successfully!');
    console.log('Added:');
    console.log('- 3 subjects');
    console.log('- 5 sections');
    console.log('- 10 videos');

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
