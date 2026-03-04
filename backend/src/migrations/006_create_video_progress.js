exports.up = async function(knex) {
  await knex.schema.createTable('video_progress', (table) => {
    table.increments('id').primary();
    table.bigInteger('user_id').unsigned().notNullable();
    table.integer('video_id').unsigned().notNullable();
    table.integer('last_position_seconds').defaultTo(0);
    table.boolean('is_completed').defaultTo(false);
    table.timestamp('completed_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('video_id').references('id').inTable('videos').onDelete('CASCADE');
    table.unique(['user_id', 'video_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('video_progress');
};
