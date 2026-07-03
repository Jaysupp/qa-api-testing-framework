const fs = require('fs');
const { faker } = require('@faker-js/faker');

const generateData = () => {
  const users = [];
  const topics = [];
  const questions = [];
  const answers = [];
  const follows = [];

  // Generate Topics
  const topicNames = ['Technology', 'Science', 'Programming', 'Health', 'Travel', 'Food', 'Business', 'Art', 'Sports', 'Entertainment'];
  for (let i = 0; i < topicNames.length; i++) {
    topics.push({
      id: i + 1,
      name: topicNames[i],
      description: faker.lorem.sentence()
    });
  }

  // Generate Users (at least 20)
  const numUsers = 25;
  for (let i = 1; i <= numUsers; i++) {
    users.push({
      id: i,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      password: 'password123',
      role: i === 1 ? 'admin' : 'user',
      avatar: faker.image.avatar(),
      bio: faker.lorem.sentence(),
      createdAt: faker.date.past().toISOString()
    });
  }

  // Generate Questions (at least 50)
  const numQuestions = 60;
  for (let i = 1; i <= numQuestions; i++) {
    questions.push({
      id: i,
      userId: faker.number.int({ min: 1, max: numUsers }),
      topicId: faker.number.int({ min: 1, max: topicNames.length }),
      title: faker.lorem.sentence({ min: 5, max: 10 }),
      body: faker.lorem.paragraphs(2),
      createdAt: faker.date.past().toISOString(),
      upvotes: faker.number.int({ min: 0, max: 100 }),
      downvotes: faker.number.int({ min: 0, max: 20 })
    });
  }

  // Generate Answers (at least 100)
  const numAnswers = 120;
  for (let i = 1; i <= numAnswers; i++) {
    answers.push({
      id: i,
      questionId: faker.number.int({ min: 1, max: numQuestions }),
      userId: faker.number.int({ min: 1, max: numUsers }),
      body: faker.lorem.paragraphs(faker.number.int({ min: 1, max: 3 })),
      createdAt: faker.date.past().toISOString(),
      upvotes: faker.number.int({ min: 0, max: 50 }),
      downvotes: faker.number.int({ min: 0, max: 10 }),
      isAccepted: faker.datatype.boolean()
    });
  }

  // Generate Follows
  const numFollows = 50;
  for (let i = 1; i <= numFollows; i++) {
    const type = faker.helpers.arrayElement(['user', 'topic']);
    follows.push({
      id: i,
      followerId: faker.number.int({ min: 1, max: numUsers }),
      followingId: type === 'user' 
        ? faker.number.int({ min: 1, max: numUsers }) 
        : faker.number.int({ min: 1, max: topicNames.length }),
      type: type,
      createdAt: faker.date.past().toISOString()
    });
  }

  return {
    users,
    topics,
    questions,
    answers,
    follows
  };
};

const data = generateData();
fs.writeFileSync('db.json', JSON.stringify(data, null, 2));
console.log('Successfully generated db.json with realistic data!');
