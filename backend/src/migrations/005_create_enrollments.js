exports.up = async function(knex) {
  await knex.schema.createTable('enrollments', (table) => {
    table.increments('id').primary();
    table.bigInteger('user_id').unsigned().notNullable();
    table.integer('subject_id').unsigned().notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('subject_id').references('id').inTable('subjects').onDelete('CASCADE');
    table.unique(['user_id', 'subject_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('enrollments');
};
